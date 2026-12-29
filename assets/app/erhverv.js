// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Erhvervskortet: landbrug, råstoffer, energi og industri med skoleatlassets symboler
'use strict';

// ================================================= erhvervskortet
const EFARVE = { l: '#4a7a2c', h: '#23689a', e: '#3d4147', m: '#96560f', i: '#a3322a' }, ETYPE = new Map(ERHVERV.T.map(t => [t.id, t]));
// symboler, der er nemmest at regne ud: druer, tandhjul og en chip
const eCirkel = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const ESTI = {
  GRAPE: [[7, 9], [12, 9], [17, 9], [9.500, 13.200], [14.500, 13.200], [12, 17.400]].map(q => eCirkel(q[0], q[1], 2.300)).join('') + 'M11.200 2h1.600v4.500h-1.600zM13 3c2-2 5-2 6 0c-2 2-4 2-6 0z',
  GEAR: 'M' + Array.from({ length: 32 }, (_, i) => { const r = i % 4 < 2 ? 10.500 : 7.800, v = (i - .5) * Math.PI / 16; return (12 + r * Math.cos(v)).toFixed(2) + ' ' + (12 + r * Math.sin(v)).toFixed(2); }).join('L') + 'z' + eCirkel(12, 12, 3.400),
  CHIP: 'M6 6h12v12h-12zM9 9v6h6v-6z' + [8, 11.250, 14.500].map(a => `M${a} 2h1.500v3h-1.500zM${a} 19h1.500v3h-1.500zM2 ${a}h3v1.500h-3zM19 ${a}h3v1.500h-3z`).join('')
};
const eIkon = t => { const b = t.i[0] === '#' ? t.i.slice(1) : '', f = EFARVE[t.g], rund = 'lh'.includes(t.g); return `<svg class="eik" viewBox="0 0 32 32" aria-hidden="true">${rund ? `<circle cx="16" cy="16" r="15" fill="${f}"/>` : `<rect x="1" y="1" width="30" height="30" rx="${t.g === 'i' ? 7 : 2}" fill="${f}"/>`}${b ? `<text x="16" y="21.500" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif" font-weight="700" font-size="15" fill="#fff">${b}</text>` : `<path transform="translate(5.500 5.500) scale(.875)" fill="#fff" fill-rule="evenodd" d="${ESTI[t.i] || t.i}"/>`}</svg>`; };
let erhv = null, eVis = null, eLande = null;   // erhv: {valgt: vare, sted: nummer}, eVis: de grupper, der er slået til
const eGrupper = () => eVis ??= new Set(Array.isArray(husk.erhverv) && husk.erhverv.some(g => ERHVERV.G[g]) ? husk.erhverv.filter(g => ERHVERV.G[g]) : Object.keys(ERHVERV.G));
const eLand = () => eLande ??= ERHVERV.S.map(q => q[5] || Kort.landHer([q[1], q[2]]));
function erhvSlut() { erhv = null; Kort.erhverv(null); $('#ramme').classList.remove('felt'); }
function eKort() { const t = erhv.valgt && ETYPE.get(erhv.valgt); Kort.erhverv({ S: ERHVERV.S, type: ETYPE, farve: EFARVE, sti: ESTI, grupper: eGrupper(), valgt: erhv.valgt, sted: erhv.sted, lande: new Set(t ? t.p : []) }); }
function erhverv(vare = null, sted = null, flyv = true) {
  if (!D) return; if (maaler) maal(false); if (herTil) herSkift(false); if (rejse) rejsSlut(); if (hi) stil('fysisk'); if (wk) vejrSkift(false); if (visning && visning !== 'erhverv') luk(); valgt = null; if (!ETYPE.has(vare)) vare = null;
  const nyt = !erhv; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); erhv = { valgt: vare, sted }; $('#ramme').classList.add('felt'); eKort();
  if (vare) {
    const t = ETYPE.get(vare), a = ERHVERV.S.map((q, i) => [q, i]).filter(q => q[0][0] === vare).sort((p, q) => p[0][4] - q[0][4]), C = new Intl.Collator(AtlasSprog.locale).compare, land1 = i => { const k = eLand()[i]; return k && L[k] && L[k].n !== ERHVERV.S[i][3] ? L[k].n : ''; };
    vis('erhverv', AtlasSprog.skabelon`<h2 class="eh">${eIkon(t)}${esc(t.n)}</h2><p class="under">${esc(ERHVERV.G[t.g])}</p><p class="tekst">${esc(t.t)}</p><h3>Store producenter</h3><p>${t.p.map(k => L[k]).filter(Boolean).sort((p, q) => C(p.n, q.n)).map(l => landLink(l.k)).join(', ')}</p><p class="under">I alfabetisk orden. Landene er farvet på kortet.</p>
      <h3>Steder på kortet</h3><div class="liste">${a.map(([q, i]) => AtlasSprog.skabelon`<button class="rk" data-ested="${i}" aria-current="${i === sted}"><span>${esc(q[3])}</span><small>${esc(land1(i))}</small></button>`).join('')}</div><div class="knapper"><button class="knap h" id="ealle">Hele erhvervskortet</button></div>${t.k ? AtlasSprog.skabelon`<p class="kilde">Producenter: ${esc(t.k)}</p>` : ''}`);
    $('#ealle').onclick = () => erhverv(); $$('[data-ested]', ind).forEach(b => b.onclick = () => eSted(+b.dataset.ested, true)); const nu = sted !== null && $(`[data-ested="${sted}"]`, ind); if (nu) nu.scrollIntoView({ block: 'nearest' });
  } else {
    const G = eGrupper(); vis('erhverv', AtlasSprog.skabelon`<h2>Erhvervskortet</h2><p class="tekst">Hvad lever verden af? Klik på et symbol på kortet eller en vare herunder. Zoom ind for at se flere steder.</p>${Object.entries(ERHVERV.G).map(([g, n]) => AtlasSprog.skabelon`<label class="eg"><input type="checkbox" data-eg="${g}"${G.has(g) ? ' checked' : ''}><b>${esc(n)}</b></label><div class="evare">${ERHVERV.T.filter(t => t.g === g).map(t => AtlasSprog.skabelon`<button data-evare="${t.id}">${eIkon(t)}<span>${esc(t.n)}</span></button>`).join('')}</div>`).join('')}<p class="kilde">Tegnet til dette atlas som i et skoleatlas. Symbolerne viser vigtige områder, ikke alle, og står omtrent på stedet.</p>`);
    $$('[data-eg]', ind).forEach(c => c.onchange = () => { c.checked ? G.add(c.dataset.eg) : G.delete(c.dataset.eg); gem('erhverv', [...G]); eKort(); }); $$('[data-evare]', ind).forEach(b => b.onclick = () => erhverv(b.dataset.evare));
    if (nyt && flyv && Kort.v.k > 4) Kort.til(12, 20, 1);
  }
}
function eSted(i, flyv) { const q = ERHVERV.S[i]; if (!q) return; erhverv(q[0], i, false); if (flyv) Kort.til(q[1], q[2], Math.max(Kort.v.k, 5)); }
// til landeopslaget: hvad folk arbejder med, og hvad landet er kendt for
function eLandHtml(k) {
  const d = [['SL.AGR.EMPL.ZS', AtlasSprog.tekst('Landbrug'), EFARVE.l], ['SL.IND.EMPL.ZS', AtlasSprog.tekst('Industri'), EFARVE.i], ['SL.SRV.EMPL.ZS', AtlasSprog.tekst('Service'), '#3b78c2']].map(q => [...q, vaerdi(q[0], k)]), alle = d.every(q => q[3] !== null), sum = d.reduce((a, q) => a + (q[3] || 0), 0) || 1;
  const s = [...new Set(ERHVERV.S.filter((_, i) => eLand()[i] === k).map(q => q[0]))].map(q => ETYPE.get(q)); if (!alle && !s.length) return '';
  return AtlasSprog.skabelon`<h3>Erhverv</h3>${alle ? AtlasSprog.skabelon`<p class="under" style="margin-bottom:6px">Så mange af de beskæftigede arbejder med:</p><div class="ebar" aria-hidden="true">${d.map(q => `<i style="width:${q[3] / sum * 100}%;background:${q[2]}"></i>`).join('')}</div><p class="eforkl">${d.map(q => `<span><i class="farve" style="background:${q[2]}"></i>${esc(q[1])} ${tal(q[3], q[3] < 10 ? 1 : 0)} %</span>`).join('')}</p>` : ''}${s.length ? AtlasSprog.skabelon`<div class="evare">${s.map(t => AtlasSprog.skabelon`<button data-evare="${t.id}">${eIkon(t)}<span>${esc(t.n)}</span></button>`).join('')}</div>` : ''}`;
}
ind.addEventListener('click', e => { const b = visning === 'land' && e.target.closest('[data-evare]'); if (b) erhverv(b.dataset.evare); });
const erhvTitel = () => AtlasSprog.tekst('Erhvervskort') + (erhv && erhv.valgt ? ': ' + ETYPE.get(erhv.valgt).n : '');
